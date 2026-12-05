using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        string result = "";
        for (int i = 0; i < s.Length; i++) {
            if (i > 0) result += "-";
            result += s[i];
        }
        Console.WriteLine(result);
    }
}
