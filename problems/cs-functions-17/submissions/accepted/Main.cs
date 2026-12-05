using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool canApply(char op, long b) {
        return !((op == '/' || op == '%') && b == 0);
    }

    static long apply(long a, char op, long b) {
        switch (op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return a / b;
            default: return a % b;
        }
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long total = 0;
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            long a = long.Parse(p[0]), b = long.Parse(p[2]);
            char op = p[1][0];
            if (canApply(op, b)) {
                long r = apply(a, op, b);
                Console.WriteLine(r);
                total += r;
            } else {
                Console.WriteLine("error");
            }
        }
        Console.WriteLine(total);
    }
}
