import { useState, useCallback } from "react";
import {
  Card,
  FormLayout,
  TextField,
  Select,
  Button,
  BlockStack,
  InlineStack,
  Checkbox,
  Banner,
  ResourceList,
  ResourceItem,
  Thumbnail,
  Text,
} from "@shopify/polaris";

export default function BundleForm({ bundle, onSubmit, isSubmitting, errors, success }) {
  const [formData, setFormData] = useState({
    title: bundle?.title || "",
    description: bundle?.description || "",
    discountType: bundle?.discountType || "percentage",
    discountValue: bundle?.discountValue?.toString() || "10",
    isActive: bundle?.isActive ?? true,
    products: bundle?.products || [],
  });

  const [showProductPicker, setShowProductPicker] = useState(false);

  const handleChange = useCallback((field) => (value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = () => {
    // Validation
    if (!formData.title.trim()) {
      alert("Please enter a bundle title");
      return;
    }
    if (formData.products.length === 0) {
      alert("Please add at least one product");
      return;
    }
    if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
      alert("Please enter a valid discount value");
      return;
    }

    onSubmit(formData);
  };

  const handleAddProduct = () => {
    // In a real app, you'd open Shopify's Resource Picker
    // For now, we'll add a mock product
    const mockProduct = {
      productId: `gid://shopify/Product/${Date.now()}`,
      productTitle: `Sample Product ${formData.products.length + 1}`,
      variantId: `gid://shopify/ProductVariant/${Date.now()}`,
      variantTitle: "Default",
      quantity: 1,
      price: "29.99",
      imageUrl: "https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png",
    };

    setFormData((prev) => ({
      ...prev,
      products: [...prev.products, mockProduct],
    }));
  };

  const handleRemoveProduct = (index) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index),
    }));
  };

  const handleQuantityChange = (index, quantity) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.map((p, i) =>
        i === index ? { ...p, quantity: parseInt(quantity) || 1 } : p
      ),
    }));
  };

  return (
    <BlockStack gap="500">
      {errors && (
        <Banner tone="critical">
          <p>{errors}</p>
        </Banner>
      )}
      
      {success && (
        <Banner tone="success">
          <p>Bundle saved successfully!</p>
        </Banner>
      )}

      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" as="h2">
            Bundle Details
          </Text>
          <FormLayout>
            <TextField
              label="Bundle Title"
              value={formData.title}
              onChange={handleChange("title")}
              autoComplete="off"
              placeholder="e.g., Summer Essentials Bundle"
            />

            <TextField
              label="Description"
              value={formData.description}
              onChange={handleChange("description")}
              multiline={3}
              autoComplete="off"
              placeholder="Describe what's included in this bundle"
            />

            <InlineStack gap="400" blockAlign="end">
              <div style={{ flex: 1 }}>
                <Select
                  label="Discount Type"
                  options={[
                    { label: "Percentage", value: "percentage" },
                    { label: "Fixed Amount", value: "fixed" },
                  ]}
                  value={formData.discountType}
                  onChange={handleChange("discountType")}
                />
              </div>
              <div style={{ flex: 1 }}>
                <TextField
                  label="Discount Value"
                  type="number"
                  value={formData.discountValue}
                  onChange={handleChange("discountValue")}
                  suffix={formData.discountType === "percentage" ? "%" : "USD"}
                  min="0"
                  step="0.01"
                />
              </div>
            </InlineStack>

            <Checkbox
              label="Active (visible to customers)"
              checked={formData.isActive}
              onChange={handleChange("isActive")}
            />
          </FormLayout>
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="400">
          <InlineStack align="space-between" blockAlign="center">
            <Text variant="headingMd" as="h2">
              Products in Bundle
            </Text>
            <Button onClick={handleAddProduct}>Add Product</Button>
          </InlineStack>

          {formData.products.length === 0 ? (
            <Banner tone="info">
              <p>No products added yet. Click "Add Product" to get started.</p>
            </Banner>
          ) : (
            <ResourceList
              resourceName={{ singular: "product", plural: "products" }}
              items={formData.products}
              renderItem={(item, index) => {
                const { productId, productTitle, variantTitle, quantity, imageUrl, price } = item;
                const media = <Thumbnail source={imageUrl} alt={productTitle} />;

                return (
                  <ResourceItem id={productId} media={media}>
                    <BlockStack gap="200">
                      <InlineStack align="space-between">
                        <Text variant="bodyMd" fontWeight="bold" as="h3">
                          {productTitle}
                        </Text>
                        <Button
                          variant="plain"
                          tone="critical"
                          onClick={() => handleRemoveProduct(index)}
                        >
                          Remove
                        </Button>
                      </InlineStack>
                      <Text variant="bodySm" as="p" tone="subdued">
                        {variantTitle} • ${price}
                      </Text>
                      <div style={{ maxWidth: "100px" }}>
                        <TextField
                          label="Quantity"
                          type="number"
                          value={quantity.toString()}
                          onChange={(value) => handleQuantityChange(index, value)}
                          min="1"
                        />
                      </div>
                    </BlockStack>
                  </ResourceItem>
                );
              }}
            />
          )}
        </BlockStack>
      </Card>

      <InlineStack align="end" gap="200">
        <Button url="/app/bundles">Cancel</Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          loading={isSubmitting}
        >
          {bundle ? "Update Bundle" : "Create Bundle"}
        </Button>
      </InlineStack>
    </BlockStack>
  );
}