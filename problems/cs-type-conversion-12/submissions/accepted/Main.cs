using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim().Replace("$", "").Replace(",", "");
        double price = double.Parse(s);
        Console.WriteLine((price * 0.8).ToString("F2"));
    }
}
