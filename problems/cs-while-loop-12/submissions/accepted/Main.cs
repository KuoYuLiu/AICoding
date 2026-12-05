using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        string bin = n == 0 ? "0" : "";
        int ones = 0;
        while (n > 0)
        {
            bin = (n % 2) + bin;
            ones += (int)(n % 2);
            n /= 2;
        }
        Console.WriteLine(bin);
        Console.WriteLine(ones);
    }
}
