using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        int sum = 0;
        long rev = 0;
        for (int i = s.Length - 1; i >= 0; i--) {
            int d = s[i] - '0';
            sum += d;
            rev = rev * 10 + d;
        }
        Console.WriteLine(sum);
        Console.WriteLine(rev);
    }
}
