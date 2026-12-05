using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long fact(int n) {
        if (n == 0) return 1;
        return n * fact(n - 1);
    }

    static void Main()
    {
        Console.WriteLine(fact(int.Parse(Console.ReadLine())));
    }
}
