import {useFormik} from 'formik';
import {Keyboard} from 'react-native';
import {SendMessageFormType} from '../utils/schemaTypes';
import {sendMessageSchema} from '../utils/validationsSchema';
import useNavigationHook from './useNavigationHook';
import useRouteHook from './useRouteHook';
import useHelper from './useHelper';
import {useLeads} from '.';
import Toast from 'react-native-toast-message';

const useSendMessage = () => {
  const {goBackWithAlert} = useNavigationHook();
  const {goToWhatsapp} = useHelper();
  const {onSendLeads, isLoading} = useLeads();
  const {vendorPhone, venueId, prefillDetails} = useRouteHook({
    screenName: 'SendMessage',
  }).params;

  const form = useFormik<SendMessageFormType>({
    initialValues: {
      name: global.userInfo.name,
      phone: global.userInfo.phone,
      email: '',
      date: '',
      details: prefillDetails || '',
    },
    validationSchema: sendMessageSchema,
    onSubmit: async values => {
      if (!global.userInfo) {
        return;
      }

      Keyboard.dismiss();
      const message = `name: ${values.name}\nphone: ${values.phone}\ndate: ${
        values.date
      }\nemail: ${values.email ? values.email : 'nil'}\ndetails: ${
        values.details
      }`;
      const body = {
        user_id: global.userInfo.id,
        vendor_id: Number(venueId),
        leads_contact_type: 'message',
        phone: vendorPhone,
        // name: values.name,
        // email: values.email,
        // details: values.details,
        // lead_date: values.date,
      };
      await onSendLeads(body);
      goToWhatsapp(vendorPhone, message);
    },
  });

  return {
    form,
    goBackWithAlert,
    isLoading: isLoading,
  };
};

export default useSendMessage;
