using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), sum = 0;
        for (int i = 1; i <= n; i++) sum += i;
        Console.WriteLine(sum);
    }
}
