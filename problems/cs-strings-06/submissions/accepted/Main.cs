using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine();
        char[] cs = s.ToCharArray();
        for (int i = 0; i < cs.Length; i++) {
            if (char.IsUpper(cs[i])) cs[i] = char.ToLower(cs[i]);
            else if (char.IsLower(cs[i])) cs[i] = char.ToUpper(cs[i]);
        }
        Console.WriteLine(new string(cs));
    }
}
