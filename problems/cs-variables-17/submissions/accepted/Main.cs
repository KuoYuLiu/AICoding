using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long a = 1, b = 1, sum = 1;
        for (int i = 2; i <= n; i++)
        {
            sum += b;
            long t = a + b;
            a = b;
            b = t;
        }
        Console.WriteLine(a + " " + sum);
    }
}
