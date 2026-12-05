using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string[] p = Console.ReadLine().Split();
        string a = p[0], b = p[1];
        if (a == b) Console.WriteLine("draw");
        else if ((a == "rock" && b == "scissors") || (a == "scissors" && b == "paper") || (a == "paper" && b == "rock")) Console.WriteLine("player1");
        else Console.WriteLine("player2");
    }
}
