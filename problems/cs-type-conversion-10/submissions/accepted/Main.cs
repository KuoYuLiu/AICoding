using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        Console.WriteLine(Convert.ToString(n, 2));
        Console.WriteLine(Convert.ToString(n, 8));
        Console.WriteLine(Convert.ToString(n, 16));
    }
}
