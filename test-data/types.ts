export type Title = 'Mr' | 'Mrs';

export interface User {
  title: Title;
  name: string;
  email: string;
  password: string;
  birthDay: string;
  birthMonth: string; // "1".."12" — matches the <option value> of the month select
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export interface Product {
  id: number;
  name: string;
  /** Price exactly as rendered on the site, e.g. "Rs. 500". */
  price: string;
}

export interface PaymentCard {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string;
  expiryYear: string;
}
