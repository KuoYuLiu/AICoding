using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int square(int x) {
        return x * x;
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var parts = new List<int>();
        for (int i = 1; i <= n; i++) parts.Add(square(i));
        Console.WriteLine(string.Join(" ", parts));
    }
}
