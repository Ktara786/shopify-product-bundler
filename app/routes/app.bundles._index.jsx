import { useLoaderData, useNavigate } from "react-router";
import {
  Page,
  Layout,
  Card,
  IndexTable,
  Text,
  Badge,
  EmptyState,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { getBundles } from "../models/bundle.server";

export async function loader({ request }) {
  const { session } = await authenticate.admin(request);
  const bundles = await getBundles(session.shop);
  return { bundles }; // Just return the object
}

export default function BundlesIndex() {
  const { bundles } = useLoaderData();
  const navigate = useNavigate();

  const resourceName = {
    singular: "bundle",
    plural: "bundles",
  };

  const rowMarkup = bundles.map((bundle, index) => (
    <IndexTable.Row
      id={bundle.id}
      key={bundle.id}
      position={index}
      onClick={() => navigate(`/app/bundles/${bundle.id}`)}
    >
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="bold" as="span">
          {bundle.title}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        {bundle.products.length} products
      </IndexTable.Cell>
      <IndexTable.Cell>
        {bundle.discountType === "percentage"
          ? `${bundle.discountValue}% off`
          : `$${bundle.discountValue} off`}
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={bundle.isActive ? "success" : "default"}>
          {bundle.isActive ? "Active" : "Inactive"}
        </Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>
        {new Date(bundle.createdAt).toLocaleDateString()}
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  const emptyState = (
    <EmptyState
      heading="Create your first product bundle"
      action={{
        content: "Create Bundle",
        url: "/app/bundles/new",
      }}
      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
    >
      <p>
        Bundle products together and offer discounts to increase your average
        order value.
      </p>
    </EmptyState>
  );

  return (
    <Page
      title="Product Bundles"
      primaryAction={{
        content: "Create Bundle",
        url: "/app/bundles/new",
      }}
    >
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {bundles.length === 0 ? (
              emptyState
            ) : (
              <IndexTable
                resourceName={resourceName}
                itemCount={bundles.length}
                headings={[
                  { title: "Title" },
                  { title: "Products" },
                  { title: "Discount" },
                  { title: "Status" },
                  { title: "Created" },
                ]}
                selectable={false}
              >
                {rowMarkup}
              </IndexTable>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}