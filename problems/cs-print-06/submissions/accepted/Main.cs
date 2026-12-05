using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        double price = double.Parse(p[0]);
        int qty = int.Parse(p[1]);
        Console.WriteLine("Total: " + (price * qty).ToString("F2"));
    }
}
