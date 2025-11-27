import { Injectable } from '@nestjs/common';
import {
  ApiError,
  CheckoutPaymentIntent,
  Client,
  CustomError,
  Environment,
  LogLevel,
  OrdersController,
} from '@paypal/paypal-server-sdk';

@Injectable()
export class PayPalService {
  private client: Client;
  private ordersController: OrdersController;

  constructor() {
    // Initialize PayPal client with environment variables
    this.client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: process.env.PAYPAL_CLIENT_ID || 'YourClientId',
        oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET || 'YourClientSecret',
      },
      timeout: 0,
      environment: (process.env.PAYPAL_ENVIRONMENT as Environment) || Environment.Sandbox,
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
  ) {
    try {
      const collect = {
        body: {
          intent: CheckoutPaymentIntent.Capture,
          purchaseUnits: [
            {
              amount: {
                currencyCode: currencyCode,
                value: amount,
              },
            },
          ],
          applicationContext: {
            returnUrl: returnUrl,
            cancelUrl: cancelUrl,
          },
        },
        prefer: 'return=minimal',
      };

      const response = await this.ordersController.createOrder(collect);
      
      if (response.result && response.result.id) {
        return {
          success: true,
          orderId: response.result.id,
          status: response.result.status,
          links: response.result.links,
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

