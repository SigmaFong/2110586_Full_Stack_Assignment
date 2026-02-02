import { create } from "zustand";

type FormData = {
  name: string;
  email: string;
  age: number | "";
};

type FormStore = {
  step: number;
  data: FormData;

  setField: (field: keyof FormData, value: any) => void;
  nextStep: () => void;
  prevStep: () => void;

  isStepValid: (step: number) => boolean;
};

export const useFormStore = create<FormStore>((set, get) => ({
  step: 1,

  data: {
    name: "",
    email: "",
    age: "",
  },

  setField: (field, value) =>
    set(state => ({
      data: { ...state.data, [field]: value }
    })),

  nextStep: () =>
    set(state => ({ step: state.step + 1 })),

  prevStep: () =>
    set(state => ({ step: state.step - 1 })),

  isStepValid: (step) => {
    const { data } = get();

    if (step === 1) {
      return data.name.trim() !== "";
    }

    if (step === 2) {
      return data.email.trim() !== "";
    }

    return true;
  }
}));
