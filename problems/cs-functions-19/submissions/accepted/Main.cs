using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static readonly int[] VAL = { 1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1 };
    static readonly string[] SYM = { "M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I" };

    static string toRoman(int n) {
        string s = "";
        for (int i = 0; i < 13; i++)
            while (n >= VAL[i]) {
                s += SYM[i];
                n -= VAL[i];
            }
        return s;
    }

    static int value(char c) {
        int[] v = { 1, 5, 10, 50, 100, 500, 1000 };
        return v["IVXLCDM".IndexOf(c)];
    }

    static int fromRoman(string s) {
        int total = 0;
        for (int i = 0; i < s.Length; i++) {
            int v = value(s[i]);
            if (i + 1 < s.Length && v < value(s[i + 1])) total -= v;
            else total += v;
        }
        return total;
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string t = Console.ReadLine().Trim();
            if (char.IsDigit(t[0])) Console.WriteLine(toRoman(int.Parse(t)));
            else Console.WriteLine(fromRoman(t));
        }
    }
}
