import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export interface OrderStatusEmailProps {
  customerName: string;
  orderNo: string;
  status: string;
  courierName?: string;
  trackingCode?: string;
  note?: string;
  trackingUrl: string;
}

export function OrderStatusUpdateEmail({
  customerName,
  orderNo,
  status,
  courierName,
  trackingCode,
  note,
  trackingUrl,
}: OrderStatusEmailProps) {
  const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Html>
      <Head />
      <Preview>
        Order {orderNo} is now {statusLabel}
      </Preview>
      <Body style={{ backgroundColor: "#f8f8f8", fontFamily: "Inter, Arial, sans-serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#ffffff", borderRadius: "12px", maxWidth: "560px", margin: "0 auto", padding: "32px" }}>
          <Text style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "0.08em", margin: "0 0 16px" }}>
            PIKLY
          </Text>
          <Heading style={{ fontSize: "22px", fontWeight: 600, margin: "0 0 8px", color: "#000000" }}>
            Order {orderNo} — {statusLabel}
          </Heading>
          <Text style={{ fontSize: "14px", color: "#525252", margin: "0 0 20px" }}>
            Hi {customerName}, your order status has been updated to{" "}
            <strong>{statusLabel}</strong>.
          </Text>

          {(courierName || trackingCode || note) && (
            <Section style={{ backgroundColor: "#eeeeee", borderRadius: "10px", padding: "16px", marginBottom: "20px" }}>
              {courierName && (
                <Text style={{ fontSize: "13px", margin: "0 0 6px", color: "#000000" }}>
                  Courier: <strong>{courierName}</strong>
                </Text>
              )}
              {trackingCode && (
                <Text style={{ fontSize: "13px", margin: "0 0 6px", color: "#000000" }}>
                  Tracking Number: <strong>{trackingCode}</strong>
                </Text>
              )}
              {note && (
                <Text style={{ fontSize: "13px", margin: "0", color: "#525252" }}>
                  Note: {note}
                </Text>
              )}
            </Section>
          )}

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
            View Order Status
          </Button>
        </Container>
      </Body>
    </Html>
  );
}
