using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        Console.WriteLine(s.Length);
        Console.WriteLine(s[0] + " " + s[s.Length - 1]);
    }
}
