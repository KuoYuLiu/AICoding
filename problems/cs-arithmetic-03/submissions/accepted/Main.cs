using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        Console.WriteLine(n % 2 == 0 ? "even" : "odd");
        Console.WriteLine(n % 3);
    }
}
