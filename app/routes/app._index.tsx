import { useLoaderData } from "react-router";
import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  Button,
  InlineGrid,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { getBundles } from "../models/bundle.server";

import type { LoaderFunctionArgs } from "react-router-dom";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);
  const bundles = await getBundles(session.shop);
  
  const stats = {
    total: bundles.length,
    active: bundles.filter(b => b.isActive).length,
    inactive: bundles.filter(b => !b.isActive).length,
  };

  return { stats }; // Just return the object directly
}

export default function Index() {
  const { stats } = useLoaderData();

  return (
    <Page title="Product Bundle Builder">
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            <Text variant="headingMd" as="h2">
              Welcome to Bundle Builder! 🎁
            </Text>
            <Text variant="bodyMd" as="p">
              Create attractive product bundles to increase your average order value.
            </Text>

            <InlineGrid columns={3} gap="400">
              <Card>
                <BlockStack gap="200">
                  <Text variant="headingLg" as="h3">
                    {stats.total}
                  </Text>
                  <Text variant="bodyMd" as="p" tone="subdued">
                    Total Bundles
                  </Text>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text variant="headingLg" as="h3" tone="success">
                    {stats.active}
                  </Text>
                  <Text variant="bodyMd" as="p" tone="subdued">
                    Active Bundles
                  </Text>
                </BlockStack>
              </Card>

              <Card>
                <BlockStack gap="200">
                  <Text variant="headingLg" as="h3">
                    {stats.inactive}
                  </Text>
                  <Text variant="bodyMd" as="p" tone="subdued">
                    Inactive Bundles
                  </Text>
                </BlockStack>
              </Card>
            </InlineGrid>

            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd" as="h3">
                  Quick Start
                </Text>
                <Text variant="bodyMd" as="p">
                  1. Create a new bundle with products
                </Text>
                <Text variant="bodyMd" as="p">
                  2. Set discount percentage or fixed amount
                </Text>
                <Text variant="bodyMd" as="p">
                  3. Activate the bundle to show on your store
                </Text>
                <Button url="/app/bundles/new" variant="primary">
                  Create Your First Bundle
                </Button>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}