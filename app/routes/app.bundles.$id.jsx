import { redirect, data } from "react-router";
import { useLoaderData, useActionData, useSubmit, useNavigation } from "react-router";
import { Page } from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { getBundle, updateBundle, deleteBundle } from "../models/bundle.server";
import BundleForm from "../components/BundleForm";

export async function loader({ request, params }) {
  const { session } = await authenticate.admin(request);
  const bundle = await getBundle(params.id, session.shop);

  if (!bundle) {
    throw new Response("Bundle not found", { status: 404 });
  }

  return { bundle }; // Just return the object
}

export async function action({ request, params }) {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  
  if (formData.get("action") === "delete") {
    await deleteBundle(params.id, session.shop);
    return redirect("/app/bundles");
  }

  const bundleData = JSON.parse(formData.get("data"));

  try {
    await updateBundle(params.id, session.shop, bundleData);
    return { success: true }; // Just return the object
  } catch (error) {
    return data({ error: error.message }, { status: 400 }); // Use 'data' for errors
  }
}

export default function EditBundle() {
  const { bundle } = useLoaderData();
  const actionData = useActionData();
  const submit = useSubmit();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const handleSubmit = (formData) => {
    submit({ data: JSON.stringify(formData) }, { method: "post" });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this bundle?")) {
      submit({ action: "delete" }, { method: "post" });
    }
  };

  return (
    <Page
      title="Edit Bundle"
      backAction={{ url: "/app/bundles" }}
      secondaryActions={[
        {
          content: "Delete",
          destructive: true,
          onAction: handleDelete,
        },
      ]}
      narrowWidth
    >
      <BundleForm
        bundle={bundle}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        errors={actionData?.error}
        success={actionData?.success}
      />
    </Page>
  );
}