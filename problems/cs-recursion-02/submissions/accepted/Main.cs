using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int sumTo(int n) {
        if (n == 0) return 0;
        return n + sumTo(n - 1);
    }

    static void Main()
    {
        Console.WriteLine(sumTo(int.Parse(Console.ReadLine())));
    }
}
