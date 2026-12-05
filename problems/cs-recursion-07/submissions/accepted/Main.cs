using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string rev(string s) {
        if (s.Length == 0) return "";
        return rev(s.Substring(1)) + s[0];
    }

    static void Main()
    {
        Console.WriteLine(rev(Console.ReadLine().Trim()));
    }
}
