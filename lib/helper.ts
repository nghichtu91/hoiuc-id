export const moneyFormat = (money = 0) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(money);
};
export function formatPhoneNumber(phone: string) {
  if (phone.startsWith('0')) {
    return '84' + phone.slice(1);
  }
  return phone; // Nếu đã có đầu 84 hoặc chuẩn rồi thì giữ nguyên
}