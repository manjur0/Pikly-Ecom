import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { formatBDT } from "@/lib/format";

export interface OrderEmailItem {
  name: string;
  size: string;
  color: string;
  qty: number;
  unitPrice: number;
}

export interface OrderConfirmationEmailProps {
  customerName: string;
  orderNo: string;
  items: OrderEmailItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  addressText: string;
  trackingUrl: string;
}

export function OrderConfirmationEmail({
  customerName,
  orderNo,
  items,
  subtotal,
  discount,
  shipping,
  total,
  addressText,
  trackingUrl,
}: OrderConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Pikly Order Confirmed — {orderNo}</Preview>
      <Body style={{ backgroundColor: "#f8f8f8", fontFamily: "Inter, Arial, sans-serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#ffffff", borderRadius: "12px", maxWidth: "560px", margin: "0 auto", padding: "32px" }}>
          <Text style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "0.08em", margin: "0 0 16px" }}>
            PIKLY
          </Text>
          <Heading style={{ fontSize: "24px", fontWeight: 600, margin: "0 0 8px", color: "#000000" }}>
            Thank you for your order, {customerName}
          </Heading>
          <Text style={{ fontSize: "14px", color: "#525252", margin: "0 0 24px" }}>
            Order <strong>{orderNo}</strong> has been received via Cash on Delivery.
          </Text>

          <Section style={{ backgroundColor: "#eeeeee", borderRadius: "10px", padding: "16px" }}>
            {items.map((item, idx) => (
              <Text key={idx} style={{ fontSize: "13px", margin: "0 0 8px", color: "#000000" }}>
                {item.name} ({item.color}, {item.size}) × {item.qty} —{" "}
                <strong>{formatBDT(item.unitPrice * item.qty)}</strong>
              </Text>
            ))}
            <Hr style={{ borderColor: "#d4d4d4", margin: "12px 0" }} />
            <Text style={{ fontSize: "13px", margin: "0 0 4px", color: "#525252" }}>
              Subtotal: {formatBDT(subtotal)}
            </Text>
            {discount > 0 && (
              <Text style={{ fontSize: "13px", margin: "0 0 4px", color: "#525252" }}>
                Discount: -{formatBDT(discount)}
              </Text>
            )}
            <Text style={{ fontSize: "13px", margin: "0 0 4px", color: "#525252" }}>
              Delivery: {formatBDT(shipping)}
            </Text>
            <Text style={{ fontSize: "15px", fontWeight: 700, margin: "8px 0 0", color: "#000000" }}>
              Total Payable (COD): {formatBDT(total)}
            </Text>
          </Section>

          <Text style={{ fontSize: "13px", color: "#525252", margin: "20px 0" }}>
            <strong>Delivery Address:</strong> {addressText}
          </Text>

          <Button
            href={trackingUrl}
            style={{
              backgroundColor: "#000000",
              borderRadius: "9999px",
              color: "#ffffff",
              display: "inline-block",
              fontSize: "13px",
              fontWeight: 600,
              padding: "12px 24px",
              textDecoration: "none",
            }}
          >
            Track Your Order
          </Button>
        </Container>
      </Body>
    </Html>
  );
}
