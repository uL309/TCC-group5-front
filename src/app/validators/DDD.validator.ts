import { AbstractControl, ValidationErrors } from '@angular/forms';

export function dddValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value || '';
  // Remove caracteres não numéricos
  const digits = value.replace(/\D/g, '');
  // O DDD são os dois primeiros dígitos
  const ddd = digits.substring(0, 2);

  // Lista de DDDs válidos no Brasil (11 a 99)
  const validDDD = [
    '11','12','13','14','15','16','17','18','19',
    '21','22','24','27','28',
    '31','32','33','34','35','37','38',
    '41','42','43','44','45','46',
    '47','48','49',
    '51','53','54','55',
    '61','62','64','63','65','66','67','68','69',
    '71','73','74','75','77','79',
    '81','82','83','84','85','86','87','88','89',
    '91','92','93','94','95','96','97','98','99'
  ];

  if (!validDDD.includes(ddd)) {
    return { invalidDDD: true };
  }
  return null;
}