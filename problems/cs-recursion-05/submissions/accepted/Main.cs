using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int fib(int n) {
        if (n < 2) return n;
        return fib(n - 1) + fib(n - 2);
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var parts = new List<int>();
        for (int i = 0; i <= n; i++) parts.Add(fib(i));
        Console.WriteLine(string.Join(" ", parts));
    }
}
