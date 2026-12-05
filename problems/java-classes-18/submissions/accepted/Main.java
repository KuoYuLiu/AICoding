import java.util.*;

public class Main {
    static class BigNum {
        private int[] d;

        BigNum(String s) {
            d = new int[s.length()];
            for (int i = 0; i < s.length(); i++) d[i] = s.charAt(s.length() - 1 - i) - '0';
            trim();
        }

        private BigNum(int[] digits) {
            d = digits;
            trim();
        }

        BigNum add(BigNum o) {
            int[] r = new int[Math.max(d.length, o.d.length) + 1];
            for (int i = 0; i + 1 < r.length; i++) {
                int s = r[i] + (i < d.length ? d[i] : 0) + (i < o.d.length ? o.d[i] : 0);
                r[i] = s % 10;
                r[i + 1] += s / 10;
            }
            return new BigNum(r);
        }

        BigNum multiply(BigNum o) {
            int[] r = new int[d.length + o.d.length];
            for (int i = 0; i < d.length; i++)
                for (int j = 0; j < o.d.length; j++) r[i + j] += d[i] * o.d[j];
            for (int i = 0; i + 1 < r.length; i++) {
                r[i + 1] += r[i] / 10;
                r[i] %= 10;
            }
            return new BigNum(r);
        }

        private void trim() {
            int len = d.length;
            while (len > 1 && d[len - 1] == 0) len--;
            d = Arrays.copyOf(d, len);
        }

        public String toString() {
            StringBuilder sb = new StringBuilder();
            for (int i = d.length - 1; i >= 0; i--) sb.append(d[i]);
            return sb.toString();
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BigNum x = new BigNum(sc.next()), y = new BigNum(sc.next());
        System.out.println(x.add(y));
        System.out.println(x.multiply(y));
    }
}
