using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        bool up = s.Any(char.IsUpper), low = s.Any(char.IsLower), dig = s.Any(char.IsDigit);
        int k = (s.Length >= 8 ? 1 : 0) + (up ? 1 : 0) + (low ? 1 : 0) + (dig ? 1 : 0);
        Console.WriteLine(k + " " + (k == 4 ? "strong" : k >= 2 ? "medium" : "weak"));
    }
}
