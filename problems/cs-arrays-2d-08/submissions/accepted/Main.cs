using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] b = new string[3];
        for (int i = 0; i < 3; i++) b[i] = Console.ReadLine().Trim();
        char w = '.';
        for (int i = 0; i < 3; i++) {
            if (b[i][0] != '.' && b[i][0] == b[i][1] && b[i][1] == b[i][2]) w = b[i][0];
            if (b[0][i] != '.' && b[0][i] == b[1][i] && b[1][i] == b[2][i]) w = b[0][i];
        }
        if (b[1][1] != '.' && ((b[0][0] == b[1][1] && b[1][1] == b[2][2]) || (b[0][2] == b[1][1] && b[1][1] == b[2][0]))) w = b[1][1];
        Console.WriteLine(w == '.' ? "none" : w.ToString());
    }
}
