using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        string s = p[0];
        int b1 = int.Parse(p[1]), b2 = int.Parse(p[2]);
        const string digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        long v = 0;
        foreach (char c in s) v = v * b1 + digits.IndexOf(c);
        string output = "";
        do
        {
            output = digits[(int)(v % b2)] + output;
            v /= b2;
        } while (v > 0);
        Console.WriteLine(output);
    }
}
