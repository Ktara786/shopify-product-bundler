import { redirect, data } from "react-router";
import { useActionData, useSubmit, useNavigation } from "react-router";
import { Page } from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { createBundle } from "../models/bundle.server";
import BundleForm from "../components/BundleForm";

export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const bundleData = JSON.parse(formData.get("data"));

  try {
    const bundle = await createBundle(session.shop, bundleData);
    return redirect(`/app/bundles/${bundle.id}`);
  } catch (error) {
    return data({ error: error.message }, { status: 400 }); // Use 'data' instead of 'json'
  }
}

export default function NewBundle() {
  const actionData = useActionData();
  const submit = useSubmit();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const handleSubmit = (formData) => {
    submit({ data: JSON.stringify(formData) }, { method: "post" });
  };

  return (
    <Page
      title="Create Bundle"
      backAction={{ url: "/app/bundles" }}
      narrowWidth
    >
      <BundleForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        errors={actionData?.error}
      />
    </Page>
  );
}