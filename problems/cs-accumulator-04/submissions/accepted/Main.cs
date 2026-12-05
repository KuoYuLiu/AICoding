using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        long prod = 1;
        foreach (string t in Console.ReadLine().Split()) prod *= int.Parse(t);
        Console.WriteLine(prod);
    }
}
