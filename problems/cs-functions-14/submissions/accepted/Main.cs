using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string toBase(long n, int b) {
        string digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (n == 0) return "0";
        string s = "";
        while (n > 0) {
            s = digits[(int)(n % b)] + s;
            n /= b;
        }
        return s;
    }

    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        Console.WriteLine(toBase(long.Parse(p[0]), int.Parse(p[1])));
    }
}
