using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int gcd(int a, int b) {
        while (b != 0) {
            int t = a % b;
            a = b;
            b = t;
        }
        return a;
    }

    static long lcm(int a, int b) {
        return (long)a / gcd(a, b) * b;
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) {
            int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
            Console.WriteLine(gcd(p[0], p[1]) + " " + lcm(p[0], p[1]));
        }
    }
}
