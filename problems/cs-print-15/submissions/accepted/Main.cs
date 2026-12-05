using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        string output = "";
        int len = s.Length;
        for (int i = 0; i < len; i++)
        {
            if (i > 0 && (len - i) % 3 == 0) output += ",";
            output += s[i];
        }
        Console.WriteLine(output);
    }
}
