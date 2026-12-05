using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool Win(string[] b, char p)
    {
        for (int i = 0; i < 3; i++)
        {
            if (b[i][0] == p && b[i][1] == p && b[i][2] == p) return true;
            if (b[0][i] == p && b[1][i] == p && b[2][i] == p) return true;
        }
        return (b[0][0] == p && b[1][1] == p && b[2][2] == p) || (b[0][2] == p && b[1][1] == p && b[2][0] == p);
    }

    static void Main()
    {
        string[] b = new string[3];
        for (int i = 0; i < 3; i++) b[i] = Console.ReadLine().Trim();
        int x = b.Sum(r => r.Count(ch => ch == 'X')), o = b.Sum(r => r.Count(ch => ch == 'O'));
        bool wx = Win(b, 'X'), wo = Win(b, 'O');
        if ((x != o && x != o + 1) || (wx && wo) || (wx && x != o + 1) || (wo && x != o)) Console.WriteLine("invalid");
        else if (wx) Console.WriteLine("X wins");
        else if (wo) Console.WriteLine("O wins");
        else if (x + o == 9) Console.WriteLine("draw");
        else Console.WriteLine("ongoing");
    }
}
