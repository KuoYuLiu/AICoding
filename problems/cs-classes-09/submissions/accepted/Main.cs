using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Fraction {
        public readonly long Num, Den;

        public Fraction(long a, long b) {
            if (b < 0) {
                a = -a;
                b = -b;
            }
            long g = Gcd(Math.Abs(a), b);
            Num = a / g;
            Den = b / g;
        }

        public Fraction Add(Fraction o) {
            return new Fraction(Num * o.Den + o.Num * Den, Den * o.Den);
        }

        public Fraction Multiply(Fraction o) {
            return new Fraction(Num * o.Num, Den * o.Den);
        }

        public override string ToString() {
            return Den == 1 ? Num.ToString() : Num + "/" + Den;
        }

        private static long Gcd(long a, long b) {
            return b == 0 ? a : Gcd(b, a % b);
        }
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            var x = new Fraction(long.Parse(p[0]), long.Parse(p[1]));
            var y = new Fraction(long.Parse(p[3]), long.Parse(p[4]));
            Console.WriteLine(p[2] == "+" ? x.Add(y) : x.Multiply(y));
        }
    }
}
