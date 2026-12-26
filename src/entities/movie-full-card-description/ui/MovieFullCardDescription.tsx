import { Divider, Group, Paper, Stack, Text, Title } from '@mantine/core';
import Image from 'next/image';
import { getColor } from '@/shared/configs';

interface IProductionCompany {
  name: string;
  imageLink: string | undefined;
}

interface IMovieFullCardDescriptionProps {
  trailerLink: string | null;
  description: string;
  productionList: Array<IProductionCompany>;
}

const getStudioCard = (studioName: string, studioLogoImage: string | undefined) => {
  return (
    <Group key={studioName} gap="8px">
      <Image
        src={studioLogoImage ?? '/images/no-company-logo.svg'}
        alt={studioName}
        width={100}
        height={100}
        style={{
          width: '40px',
          height: '40px',
          objectFit: 'contain',
          borderRadius: '100%',
          border: `1px solid ${getColor('grey', 1)}`,
        }}
      ></Image>
      <Text size="16px" lh="22px" fw="bold">
        {studioName}
      </Text>
    </Group>
  );
};

export function MovieFullCardDescription(props: IMovieFullCardDescriptionProps) {
  const { trailerLink, description, productionList } = props;

  return (
    <Paper p="24px" radius="12px" maw={800} w="100%" c="black" bg="white">
      <Stack gap={0}>
        {trailerLink && (
          <>
            <Stack>
              <Title order={2} size="20px" lh="20px" fw="bold">
                Trailer
              </Title>
              <iframe
                width="500"
                height="281"
                src={trailerLink}
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                style={{
                  border: 'none',
                  borderRadius: '9px',
                  padding: '3px 4px',
                  maxWidth: '500px',
                  width: '100%',
                }}
              ></iframe>
            </Stack>
            <Divider my="20px" />
          </>
        )}

        <Stack>
          <Title order={2} size="20px" lh="20px" fw="bold">
            Description
          </Title>
          <Text size="16px" lh="22px">
            {description}
          </Text>
        </Stack>
        <Divider my="20px" />
        <Stack>
          <Title order={2} size="20px" lh="20px" fw="bold">
            Production
          </Title>
          <Stack gap="12px">{productionList.map((el) => getStudioCard(el.name, el.imageLink))}</Stack>
        </Stack>
      </Stack>
    </Paper>
  );
}
