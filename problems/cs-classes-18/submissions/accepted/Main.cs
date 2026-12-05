using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class BigNum {
        private int[] d;

        public BigNum(string s) {
            d = new int[s.Length];
            for (int i = 0; i < s.Length; i++) d[i] = s[s.Length - 1 - i] - '0';
            Trim();
        }

        private BigNum(int[] digits) {
            d = digits;
            Trim();
        }

        public BigNum Add(BigNum o) {
            int[] r = new int[Math.Max(d.Length, o.d.Length) + 1];
            for (int i = 0; i + 1 < r.Length; i++) {
                int s = r[i] + (i < d.Length ? d[i] : 0) + (i < o.d.Length ? o.d[i] : 0);
                r[i] = s % 10;
                r[i + 1] += s / 10;
            }
            return new BigNum(r);
        }

        public BigNum Multiply(BigNum o) {
            int[] r = new int[d.Length + o.d.Length];
            for (int i = 0; i < d.Length; i++)
                for (int j = 0; j < o.d.Length; j++) r[i + j] += d[i] * o.d[j];
            for (int i = 0; i + 1 < r.Length; i++) {
                r[i + 1] += r[i] / 10;
                r[i] %= 10;
            }
            return new BigNum(r);
        }

        private void Trim() {
            int len = d.Length;
            while (len > 1 && d[len - 1] == 0) len--;
            Array.Resize(ref d, len);
        }

        public override string ToString() {
            var sb = new System.Text.StringBuilder();
            for (int i = d.Length - 1; i >= 0; i--) sb.Append(d[i]);
            return sb.ToString();
        }
    }

    static void Main()
    {
        var x = new BigNum(Console.ReadLine().Trim());
        var y = new BigNum(Console.ReadLine().Trim());
        Console.WriteLine(x.Add(y));
        Console.WriteLine(x.Multiply(y));
    }
}
