import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  Container,
  Group,
  Button,
  Text,
  Badge,
  Box,
} from "@mantine/core";
import {
  IconUser,
  IconLogout,
  IconMicrophone,
} from "@tabler/icons-react";

export async function Header({
  hidePublicLinks = false,
}: {
  hidePublicLinks?: boolean;
} = {}) {
  const session = await getServerSession(authOptions);

  return (
    <Box
      component="header"
      className="sticky top-0 z-50 backdrop-blur-md bg-white/90 dark:bg-[#1c252e]/90 border-b border-dashed border-[#dfe3e8] dark:border-[#2d3741]"
      py="xs"
    >
      <Container size="lg">
        <Group justify="space-between" align="center">
          {/* Logo Oficial Canarinhos */}
          <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
            <Group gap="xs">
              <Box
                component="img"
                src="/images/logo-canarinhos-transparent.png"
                alt="Logo Canarinhos"
                style={{
                  width: "40px",
                  height: "40px",
                  objectFit: "contain",
                }}
              />
              <div>
                <Text
                  fw={800}
                  size="md"
                  className="text-[#1c252e] dark:text-white"
                  style={{
                    letterSpacing: "-0.01em",
                    lineHeight: 1.1,
                  }}
                >
                  Canarinhos de Campo Largo
                </Text>
                <Text size="xs" style={{ color: "#00a76f", fontWeight: 700 }}>
                  Instituto São Domingos Sávio
                </Text>
              </div>
            </Group>
          </Link>

          {/* Links e Botão Ensaios */}
          <Group gap="md">
            {!hidePublicLinks && !session?.user && (
              <>
                <Link
                  href="/#historia"
                  className="text-sm font-medium text-[#637381] dark:text-[#919eab] hover:text-[#00a76f]"
                >
                  História
                </Link>
                <Link
                  href="/#edital-bolsistas"
                  className="text-sm font-medium text-[#637381] dark:text-[#919eab] hover:text-[#00a76f]"
                >
                  Edital
                </Link>
              </>
            )}

            {session?.user ? (
              <Group gap="xs">
                <Badge
                  color="dasherPrimary"
                  variant="light"
                  size="lg"
                  radius="sm"
                  leftSection={<IconUser size={14} />}
                >
                  {session.user.name || "Aluno"}
                </Badge>
                <Button
                  component={Link}
                  href="/ensaios"
                  variant="filled"
                  color="dasherPrimary"
                  size="sm"
                  radius="md"
                  leftSection={<IconMicrophone size={16} />}
                  fw={700}
                >
                  Área de Ensaios
                </Button>
                <Button
                  component={Link}
                  href="/api/auth/signout"
                  variant="subtle"
                  color="gray"
                  size="xs"
                  radius="md"
                  leftSection={<IconLogout size={14} />}
                >
                  Sair
                </Button>
              </Group>
            ) : (
              <Button
                component={Link}
                href="/login"
                variant="filled"
                color="dasherPrimary"
                size="sm"
                radius="md"
                leftSection={<IconMicrophone size={16} />}
                fw={700}
              >
                Área de Ensaios
              </Button>
            )}
          </Group>
        </Group>
      </Container>
    </Box>
  );
}
