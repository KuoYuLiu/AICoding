using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string s;
    static int pos = 0;

    static long factor() {
        if (s[pos] == '(') {
            pos++;
            long v = expr();
            pos++;
            return v;
        }
        long n = 0;
        while (pos < s.Length && char.IsDigit(s[pos])) n = n * 10 + (s[pos++] - '0');
        return n;
    }

    static long term() {
        long v = factor();
        while (pos < s.Length && (s[pos] == '*' || s[pos] == '/')) {
            char op = s[pos++];
            long w = factor();
            v = op == '*' ? v * w : v / w;
        }
        return v;
    }

    static long expr() {
        long v = term();
        while (pos < s.Length && (s[pos] == '+' || s[pos] == '-')) {
            char op = s[pos++];
            long w = term();
            v = op == '+' ? v + w : v - w;
        }
        return v;
    }

    static void Main()
    {
        s = Console.ReadLine().Trim();
        Console.WriteLine(expr());
    }
}
