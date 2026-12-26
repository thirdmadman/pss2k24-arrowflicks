import { IMovieDetailsResponse } from '@/types/interfaces/IMovieDetailsResponse';
import { getMovieDetailsResponseMock } from '../../__tests__/mocks/getMovieDetailsResponseMock';

export async function getMoveDetails(moveId: string) {
  if (process.env.IS_FAKE_API) {
    return getMovieDetailsResponseMock;
  }

  const resultUrl = `${process.env.TMDB_API_URL ?? ''}/movie/${moveId}?language=en-US`;

  let response = null;

  try {
    response = await fetch(resultUrl, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN ?? ''}`,
      },
      next: { revalidate: 60 * 60 * 24 },
    });
  } catch (e) {
    console.error(e);
    return null;
  }

  if (!response.ok) {
    console.error('TMDB details request failed:', response.status, 'for', resultUrl);
    return null;
  }

  let result: null | IMovieDetailsResponse = null;

  try {
    result = (await response.json()) as IMovieDetailsResponse;
  } catch (e) {
    console.error(e);
    return null;
  }

  return result;
}
