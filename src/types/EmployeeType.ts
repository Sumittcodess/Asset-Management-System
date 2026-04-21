export type PermissionsData = Record<string, string[]>;

export type FetchedEmployeeItem = {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    userType: string;
    permissions: string[];
    createdAt: string;
  };
  employee?: {
    _id: string;
    designation: string;
    dateOfJoining: string;
    dateOfBirth: string;
    gender: string;
    image?: string;
    bankDetails?: {
      account_holder_name: string;
      account_number: string;
      ifsc: string;
      account_type: string;
    };
    salary?: {
      basic_salary: string;
      hra: string;
      da: string;
      special_allowance: string;
      ta: string;
      medical_allowance: string;
      epf: string;
      pt: string;
      tds: string;
    };
    document?: {
      pan_card: string;
      aadhar_card: string;
      passport: string;
      driving_licence: string;
      other_document: string;
    };
  } | null;
};

export type gender = 'male' | 'female' | 'other';
