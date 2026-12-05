using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        long sum = 0, prod = 1;
        for (int i = 1; i <= n; i++) {
            sum += i;
            prod *= i;
        }
        Console.WriteLine(sum + " " + prod);
    }
}
