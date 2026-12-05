using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string s = Console.ReadLine().Trim();
        char[] st = new char[s.Length];
        int top = 0;
        bool ok = true;
        foreach (char c in s) {
            if (c == '(' || c == '[' || c == '{') st[top++] = c;
            else {
                char want = c == ')' ? '(' : c == ']' ? '[' : '{';
                if (top == 0 || st[top - 1] != want) {
                    ok = false;
                    break;
                }
                top--;
            }
        }
        Console.WriteLine(ok && top == 0 ? "yes" : "no");
    }
}
