using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static byte[] xorWith(byte[] data, byte[] key) {
        byte[] result = new byte[data.Length];
        for (int i = 0; i < data.Length; i++) result[i] = (byte)(data[i] ^ key[i % key.Length]);
        return result;
    }

    static void Main()
    {
        byte[] key = System.Text.Encoding.ASCII.GetBytes(Console.ReadLine().Trim());
        int n = int.Parse(Console.ReadLine());
        var sb = new System.Text.StringBuilder();
        for (int i = 0; i < n; i++) sb.Append(Console.ReadLine()).Append('\n');
        File.WriteAllText("plain.txt", sb.ToString());
        byte[] plain = File.ReadAllBytes("plain.txt");
        File.WriteAllBytes("backup.bin", xorWith(plain, key));
        byte[] backup = File.ReadAllBytes("backup.bin");
        byte[] dec = xorWith(backup, key);
        Console.Write(System.Text.Encoding.ASCII.GetString(dec));
        Console.WriteLine(backup.Length);
        Console.WriteLine(dec.SequenceEqual(plain) ? "match" : "mismatch");
    }
}
