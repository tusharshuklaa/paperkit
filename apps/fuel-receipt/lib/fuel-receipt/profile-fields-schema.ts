import { formSchema } from './form-schema';

// The Station Profile part of the form: reused across receipts, saved with a profile.
export const profileFieldsSchema = formSchema.innerType().pick({
  companyId: true,
  greeting: true,
  duplicateCopy: true,
  showSeparators: true,
  showTemplateFooter: true,
  extraTopMm: true,
  extraBottomMm: true,
  customLogo: true,
  stationName: true,
  address: true,
  telNo: true,
  fccId: true,
  cstNo: true,
  lstNo: true,
  vatNo: true,
  template: true,
  paperStyle: true,
  paperSize: true,
  footer: true,
});
