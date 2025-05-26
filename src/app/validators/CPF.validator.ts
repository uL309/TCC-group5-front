import { AbstractControl, ValidationErrors } from '@angular/forms';

export function cpfValidator(control: AbstractControl): ValidationErrors | null {
  let cpf = (control.value || '').replace(/\D/g, '');

  if (cpf.length !== 11) return { cpfInvalido: true };
  if (/^(\d)\1+$/.test(cpf)) return { cpfInvalido: true };

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += +cpf.charAt(i) * (10 - i);
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== +cpf.charAt(9)) return { cpfInvalido: true };

  soma = 0;
  for (let i = 0; i < 10; i++) soma += +cpf.charAt(i) * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== +cpf.charAt(10)) return { cpfInvalido: true };

  return null;
}