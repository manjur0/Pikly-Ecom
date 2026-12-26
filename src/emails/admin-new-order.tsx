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
import { formatBDT } from "@/lib/format";

export interface AdminNewOrderEmailProps {
  orderNo: string;
  customerName: string;
  customerPhone: string;
  total: number;
  itemCount: number;
  adminOrdersUrl: string;
}

export function AdminNewOrderEmail({
  orderNo,
  customerName,
  customerPhone,
  total,
  itemCount,
  adminOrdersUrl,
}: AdminNewOrderEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        New COD Order {orderNo} — {formatBDT(total)}
      </Preview>
      <Body style={{ backgroundColor: "#f8f8f8", fontFamily: "Inter, Arial, sans-serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#ffffff", borderRadius: "12px", maxWidth: "560px", margin: "0 auto", padding: "32px" }}>
          <Text style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "0.08em", margin: "0 0 16px" }}>
            PIKLY ADMIN
          </Text>
          <Heading style={{ fontSize: "22px", fontWeight: 600, margin: "0 0 8px", color: "#000000" }}>
            New Cash on Delivery Order: {orderNo}
          </Heading>
          <Section style={{ backgroundColor: "#eeeeee", borderRadius: "10px", padding: "16px", margin: "16px 0 20px" }}>
            <Text style={{ fontSize: "13px", margin: "0 0 6px" }}>
              Customer: <strong>{customerName}</strong> ({customerPhone})
            </Text>
            <Text style={{ fontSize: "13px", margin: "0 0 6px" }}>
              Items: <strong>{itemCount}</strong>
            </Text>
            <Text style={{ fontSize: "15px", fontWeight: 700, margin: "0" }}>
              COD Total: {formatBDT(total)}
            </Text>
          </Section>
          <Button
            href={adminOrdersUrl}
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
            Manage Order in Admin
          </Button>
        </Container>
      </Body>
    </Html>
  );
}
