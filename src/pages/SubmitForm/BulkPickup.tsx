import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import DefaultInputs from "../../components/form/form-elements/DefaultInputs";
// import InputGroup from "../../components/form/form-elements/InputGroup";
// import DropzoneComponent from "../../components/form/form-elements/DropZone";
// import CheckboxComponents from "../../components/form/form-elements/CheckboxComponents";
// import RadioButtons from "../../components/form/form-elements/RadioButtons";
// import ToggleSwitch from "../../components/form/form-elements/ToggleSwitch";
// import FileInputExample from "../../components/form/form-elements/FileInputExample";
// import SelectInputs from "../../components/form/form-elements/SelectInputs";
// import TextAreaInput from "../../components/form/form-elements/TextAreaInput";
// import InputStates from "../../components/form/form-elements/InputStates";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import { BoxIcon } from "../../icons";
import { Link } from "react-router-dom";

export default function FormElements() {
  return (
    <div>
      <PageMeta
        title="Request Bulk Pickup"
        description="Form to request for bulk pickup"
      />
      <PageBreadcrumb pageTitle="SUBMIT A REQUEST" />
      <div className="w-full space-y-6">
        <div className="space-y-6">
          <DefaultInputs />
          {/* <SelectInputs />
          <TextAreaInput />
          <InputStates /> */}
        </div>
        {/* <div className="space-y-6">
          <InputGroup />
          <FileInputExample />
          <CheckboxComponents />
          <RadioButtons />
          <ToggleSwitch />
          <DropzoneComponent />
        </div> */}
        <div className="flex justify-center items-center">
          <Link to="/after-bulk-req">
              <Button
                size="sm"
                variant="primary"
                startIcon={<BoxIcon className="size-5" />}
              >
                Submit Request
              </Button>
          </Link>
        </div>  
      </div>
    </div>
  );
}
