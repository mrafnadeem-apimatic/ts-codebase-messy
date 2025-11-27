import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiError,
  CheckoutPaymentIntent,
  Client,
  CustomError,
  Environment,
  LogLevel,
  OrdersController,
  PatchOp,
} from '@paypal/paypal-server-sdk';

@Injectable()
export class PayPalService {
  private client: Client;
  private ordersController: OrdersController;

  constructor(private configService: ConfigService) {
    // Initialize PayPal client with environment variables
    const clientId = this.configService.get<string>('PAYPAL_CLIENT_ID');
    const clientSecret = this.configService.get<string>('PAYPAL_CLIENT_SECRET');
    const environment = this.configService.get<string>('PAYPAL_ENVIRONMENT', 'Sandbox');

    if (!clientId || !clientSecret) {
      throw new Error('PayPal credentials are missing. Please set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in your .env file');
    }

    this.client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: clientId,
        oAuthClientSecret: clientSecret,
      },
      timeout: 0,
      environment: (environment === 'Production' ? Environment.Production : Environment.Sandbox),
      logging: {
        logLevel: LogLevel.Info,
        logRequest: {
          logBody: true,
        },
        logResponse: {
          logHeaders: true,
        },
      },
    });

    this.ordersController = new OrdersController(this.client);
  }

  async createOrder(
    amount: string,
    currencyCode: string = 'USD',
    returnUrl: string,
    cancelUrl: string,
    items?: Array<{
      name: string;
      unitAmount: { currencyCode: string; value: string };
      quantity: string;
      description?: string;
      sku?: string;
      category?: string;
    }>,
  ) {
    try {
      const purchaseUnit: any = {
        amount: {
          currencyCode: currencyCode,
          value: amount,
        },
      };

      // Add items if provided
      if (items && items.length > 0) {
        purchaseUnit.items = items;
        
        // Calculate itemTotal from items
        let itemTotal = 0;
        items.forEach((item) => {
          const unitPrice = parseFloat(item.unitAmount.value);
          const quantity = parseFloat(item.quantity);
          itemTotal += unitPrice * quantity;
        });

        // Ensure the total amount matches itemTotal (or adjust if needed)
        const calculatedTotal = itemTotal.toFixed(2);
        const providedAmount = parseFloat(amount).toFixed(2);
        
        // Use the calculated total if amounts don't match (items take precedence)
        if (Math.abs(parseFloat(calculatedTotal) - parseFloat(providedAmount)) > 0.01) {
          purchaseUnit.amount.value = calculatedTotal;
        }

        // Add breakdown to amount when items are present (required by PayPal)
        purchaseUnit.amount.breakdown = {
          itemTotal: {
            currencyCode: currencyCode,
            value: calculatedTotal,
          },
        };
      }

      const collect = {
        body: {
          intent: CheckoutPaymentIntent.Authorize,
          purchaseUnits: [purchaseUnit],
          applicationContext: {
            returnUrl: returnUrl,
            cancelUrl: cancelUrl,
          },
        },
        // Don't use minimal to get links for approval URL
        prefer: 'return=representation',
      };

      const response = await this.ordersController.createOrder(collect);
      
      if (response.result && response.result.id) {
        return {
          success: true,
          orderId: response.result.id,
          status: response.result.status,
          links: response.result.links || [],
        };
      }

      return {
        success: false,
        error: 'Failed to create order',
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateOrder(
    orderId: string,
    updates: Array<{
      op: string;
      path: string;
      value: any;
    }>,
  ) {
    try {
      const patchRequest = {
        id: orderId,
        body: updates.map((update) => ({
          op: update.op as PatchOp,
          path: update.path,
          value: update.value,
        })),
      };

      const response = await this.ordersController.patchOrder(patchRequest);
      
      // patchOrder doesn't return a result, so we check status code
      if (response.statusCode === 204 || response.statusCode === 200) {
        return {
          success: true,
          message: 'Order updated successfully',
        };
      }

      return {
        success: false,
        error: 'Failed to update order',
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async authorizeOrder(orderId: string) {
    try {
      const collect = {
        id: orderId,
        prefer: 'return=minimal',
      };

      const response = await this.ordersController.authorizeOrder(collect);
      
      if (response.result && response.result.status) {
        return {
          success: true,
          orderId: response.result.id,
          status: response.result.status,
          purchaseUnits: response.result.purchaseUnits,
        };
      }

      return {
        success: false,
        error: 'Failed to authorize order',
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async captureOrder(orderId: string) {
    try {
      const collect = {
        id: orderId,
        prefer: 'return=minimal',
      };

      const response = await this.ordersController.captureOrder(collect);
      
      if (response.result && response.result.status) {
        return {
          success: true,
          orderId: response.result.id,
          status: response.result.status,
          purchaseUnits: response.result.purchaseUnits,
        };
      }

      return {
        success: false,
        error: 'Failed to capture order',
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getOrderDetails(orderId: string) {
    try {
      const response = await this.ordersController.getOrder({ id: orderId });
      
      if (response.result) {
        return {
          success: true,
          order: response.result,
        };
      }

      return {
        success: false,
        error: 'Failed to get order details',
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private handleError(error: any) {
    if (error instanceof ApiError) {
      const errorResponse: any = {
        success: false,
        error: 'PayPal API Error',
        statusCode: error.statusCode,
        headers: error.headers,
        body: error.body,
      };

      if (error instanceof CustomError) {
        errorResponse.name = error.result?.name;
        errorResponse.message = error.result?.message;
        errorResponse.debugId = error.result?.debug_id;
        errorResponse.details = error.result?.details;
        errorResponse.links = error.result?.links;
      }

      return errorResponse;
    }

    return {
      success: false,
      error: error.message || 'Unknown error occurred',
    };
  }
}

